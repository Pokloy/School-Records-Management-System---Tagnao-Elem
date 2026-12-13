<?php
require 'vendor/autoload.php';
\ = require_once 'bootstrap/app.php';
\->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
\ = App\Models\Admin\DocumentRequest::find(12);
var_dump(\->teacher_id, optional(\->teacher)->first_name, optional(\->teacher)->last_name);

