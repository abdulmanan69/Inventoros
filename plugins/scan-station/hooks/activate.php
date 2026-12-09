<?php

// Gives the ready-made "Warehouse staff" role the scan station, once per
// organization. Safe to run twice.

require_once __DIR__.'/../src/Roles.php';

Plugins\ScanStation\Roles::createTable();
Plugins\ScanStation\Roles::ensureAll();
