<?php

// Creates the dispatch tables and the default roles. Safe to run twice: every
// table is created only when it is missing.

require_once __DIR__.'/../src/Tables.php';

require_once __DIR__.'/../src/Roles.php';

Plugins\Dispatch\Tables::create();

// Warehouse staff plan runs; a Rider role is added. Once per organization.
Plugins\Dispatch\Roles::ensureAll();
