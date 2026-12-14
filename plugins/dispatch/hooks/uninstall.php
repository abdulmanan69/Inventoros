<?php

// Deliberately keeps every dsp_* table: deleting the plugin must never delete
// a company's delivery and cash records. To remove the data for good, drop
// the dsp_* tables by hand.

// The role permissions are removed with the plugin, so forget which
// organizations were set up: a fresh install sets the default roles up again.
if (Illuminate\Support\Facades\Schema::hasTable('dsp_role_defaults')) {
    Illuminate\Support\Facades\DB::table('dsp_role_defaults')->delete();
}
