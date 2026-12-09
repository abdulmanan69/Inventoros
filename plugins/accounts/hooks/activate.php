<?php

// Creates the accounting tables and the default accounts roles. Safe to run twice: every table is created
// only when it is missing.

require_once __DIR__.'/../src/Tables.php';

require_once __DIR__.'/../src/Roles.php';

Plugins\Accounts\Tables::create();

// Accountant and Accounts assistant, once per organization.
Plugins\Accounts\Roles::ensureAll();
