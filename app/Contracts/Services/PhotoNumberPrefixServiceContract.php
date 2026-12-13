<?php

namespace App\Contracts\Services;

use App\DataTransferObjects\Output\PhotoNumberPrefixData;

interface PhotoNumberPrefixServiceContract
{
    /**
     * Every prefix, the default first.
     *
     * @return list<PhotoNumberPrefixData>
     */
    public function list(): array;
}
