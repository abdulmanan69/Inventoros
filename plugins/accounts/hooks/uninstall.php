<?php

// Deliberately keeps every acc_* table. Deleting the plugin (which the upload
// upgrade path requires) must never delete a company's books. To remove the
// data for good, drop the acc_* tables by hand.
