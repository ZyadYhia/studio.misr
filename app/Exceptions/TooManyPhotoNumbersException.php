<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * An entry never has more photo numbers than photos (`photos_expected`). It
 * happens when someone else added numbers while the dialog was open
 * (PRD 02 D2-54), or when the number of photos is lowered too far (D2-44).
 */
class TooManyPhotoNumbersException extends RuntimeException
{
    /**
     * @param  int  $alreadyAdded  How many photo numbers the entry has saved.
     */
    public function __construct(public readonly int $alreadyAdded)
    {
        parent::__construct('The entry would have more photo numbers than photos.');
    }
}
