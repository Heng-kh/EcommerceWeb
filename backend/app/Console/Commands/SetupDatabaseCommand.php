<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Artisan;

class SetupDatabaseCommand extends Command
{
    protected $signature = 'shoes:setup {--fresh : Drop all tables before migrating}';

    protected $description = 'Run migrations with bracket-safe paths and seed the store data';

    public function handle(): int
    {
        if ($this->option('fresh')) {
            $this->components->info('Dropping all tables...');
            Artisan::call('db:wipe', ['--force' => true]);
        }

        $migrationDir = database_path('migrations');
        $paths = collect(scandir($migrationDir) ?: [])
            ->filter(fn (string $file) => str_ends_with($file, '.php'))
            ->sort()
            ->map(fn (string $file) => 'database/migrations/'.$file)
            ->values()
            ->all();

        $this->components->info('Running migrations...');

        $exitCode = Artisan::call('migrate', [
            '--force' => true,
            '--path' => $paths,
        ]);

        $this->output->write(Artisan::output());

        if ($exitCode !== 0) {
            return self::FAILURE;
        }

        $this->components->info('Linking public storage...');
        Artisan::call('storage:link');
        $this->output->write(Artisan::output());

        $this->components->info('Seeding database...');

        $exitCode = Artisan::call('db:seed', ['--force' => true]);
        $this->output->write(Artisan::output());

        return $exitCode === 0 ? self::SUCCESS : self::FAILURE;
    }
}
