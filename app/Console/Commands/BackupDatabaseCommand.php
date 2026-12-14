<?php

declare(strict_types=1);

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Process\Process;
use Throwable;

/**
 * Write a compressed dump of the database to storage/app/db-backups and
 * delete the dumps older than --keep days. Meant to be run nightly by the
 * host's scheduler.
 *
 * With --disk the new dump is also copied to that filesystem disk (for
 * example "s3"), under db-backups/, and the copies older than --keep days
 * are deleted there too. A backup that only lives on the same server as the
 * database does not survive losing that server.
 *
 * PostgreSQL and MySQL/MariaDB only. The password is passed through the
 * environment so it never shows in the process list. Restore a PostgreSQL
 * dump with: pg_restore --clean --if-exists --no-owner -d <database> <file>
 */
class BackupDatabaseCommand extends Command
{
    protected $signature = 'db:backup
        {--keep=14 : Days to keep a backup}
        {--disk= : Also copy the backup to this filesystem disk, for example s3}';

    protected $description = 'Dump the database to storage/app/db-backups and prune old dumps';

    private const FOLDER = 'db-backups';

    public function handle(): int
    {
        $connection = (string) config('database.default');
        /** @var array<string, mixed> $config */
        $config = (array) config("database.connections.{$connection}");
        $driver = (string) ($config['driver'] ?? '');
        $keep = max(1, (int) $this->option('keep'));

        $directory = storage_path('app/'.self::FOLDER);
        if (! is_dir($directory) && ! @mkdir($directory, 0750, true) && ! is_dir($directory)) {
            $this->error("Cannot create {$directory}.");

            return self::FAILURE;
        }

        $stamp = now()->utc()->format('Y-m-d-His');
        if ($driver === 'pgsql') {
            $file = "{$directory}/backup-{$stamp}.dump";
            $command = ['pg_dump', '--format=custom', '--no-owner', '--no-privileges',
                '--host='.($config['host'] ?? '127.0.0.1'), '--port='.($config['port'] ?? '5432'),
                '--username='.($config['username'] ?? ''), '--file='.$file.'.tmp', (string) ($config['database'] ?? '')];
            $env = ['PGPASSWORD' => (string) ($config['password'] ?? '')];
        } elseif (in_array($driver, ['mysql', 'mariadb'], true)) {
            $file = "{$directory}/backup-{$stamp}.sql";
            $command = ['mysqldump', '--single-transaction', '--routines', '--triggers',
                '--host='.($config['host'] ?? '127.0.0.1'), '--port='.($config['port'] ?? '3306'),
                '--user='.($config['username'] ?? ''), '--result-file='.$file.'.tmp', (string) ($config['database'] ?? '')];
            $env = ['MYSQL_PWD' => (string) ($config['password'] ?? '')];
        } else {
            $this->error("db:backup supports PostgreSQL and MySQL, not \"{$driver}\".");

            return self::FAILURE;
        }

        $process = new Process($command, null, $env);
        $process->setTimeout(3600);
        $process->run();
        if (! $process->isSuccessful() || ! is_file($file.'.tmp') || filesize($file.'.tmp') === 0) {
            @unlink($file.'.tmp');
            $this->error('The dump failed: '.trim($process->getErrorOutput() ?: $process->getOutput() ?: 'no output'));

            return self::FAILURE;
        }
        rename($file.'.tmp', $file);
        $this->info(sprintf('Wrote %s (%.1f MB).', basename($file), filesize($file) / 1048576));

        $cutoff = now()->subDays($keep)->getTimestamp();
        foreach (glob($directory.'/backup-*') ?: [] as $old) {
            if (is_file($old) && filemtime($old) < $cutoff) {
                @unlink($old);
            }
        }

        $disk = (string) $this->option('disk');
        if ($disk === '') {
            $this->warn('Kept on this server only. Pass --disk to copy it somewhere else as well.');

            return self::SUCCESS;
        }

        try {
            $remote = Storage::disk($disk);
            $stream = fopen($file, 'rb');
            $stored = $remote->writeStream(self::FOLDER.'/'.basename($file), $stream);
            if (is_resource($stream)) {
                fclose($stream);
            }
            if ($stored === false) {
                throw new \RuntimeException('the disk refused the file');
            }
            foreach ($remote->files(self::FOLDER) as $path) {
                if (str_starts_with(basename($path), 'backup-') && $remote->lastModified($path) < $cutoff) {
                    $remote->delete($path);
                }
            }
        } catch (Throwable $e) {
            $this->error("The backup is on this server but the copy to \"{$disk}\" failed: ".$e->getMessage());

            return self::FAILURE;
        }
        $this->info("Copied to the \"{$disk}\" disk.");

        return self::SUCCESS;
    }
}
