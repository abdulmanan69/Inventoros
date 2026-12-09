<?php

// Forget which organizations were set up, so a fresh install starts over.

Illuminate\Support\Facades\Schema::dropIfExists('scan_station_role_defaults');
