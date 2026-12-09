<?php

// Deliberately keeps every acc_* table. Deleting the plugin must never delete a company's books. To remove the
// data for good, drop the acc_* tables by hand.

// The role permissions are removed with the plugin, so forget which
// organizations were set up: a fresh install sets the default roles up again.
if (Illuminate\Support\Facades\Schema::hasTable('acc_role_defaults')) {
    Illuminate\Support\Facades\DB::table('acc_role_defaults')->delete();
}
