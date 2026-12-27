<?php

namespace App\Interfaces;

use Illuminate\Support\Collection;
use Illuminate\Support\LazyCollection;

interface ChangeRepositoryInterface
{
    public function getMeetingChanges(?string $startDate = null, ?string $endDate = null, ?int $meetingId = null, ?int $serviceBodyId = null, ?array $changeTypes = null): Collection;
    public function getMeetingChangesInChunks(?string $startDate = null, ?string $endDate = null, ?int $meetingId = null, ?int $serviceBodyId = null, ?array $changeTypes = null): LazyCollection;
    public function getMeetingLastChangeTimes(?string $startDate = null, ?string $endDate = null, ?int $meetingId = null, ?int $serviceBodyId = null, ?array $changeTypes = null): Collection;
}
