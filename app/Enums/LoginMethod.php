<?php

namespace App\Enums;

/**
 * How an account logs in: a 4-digit PIN or a password (PRD 03 D3-16, D3-18).
 * An account has exactly one of `users.pin` / `users.password` set, and that
 * one is its method (TDR-009).
 */
enum LoginMethod: string
{
    case Pin = 'pin';
    case Password = 'password';
}
