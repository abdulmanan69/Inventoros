<?php

// Creates the accounting tables. Safe to run twice: every table is created
// only when it is missing.

require_once __DIR__.'/../src/Tables.php';

Plugins\Accounts\Tables::create();
