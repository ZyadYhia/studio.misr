import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store, update } from '@/routes/roles';
import type { Role } from './types';

type Props = {
    open: boolean;
    /** The role being renamed; null creates a new one. */
    role: Role | null;
    onClose: () => void;
    /** Called with the saved name and the roles after saving, so the page can pick the new role. */
    onSaved: (name: string, roles: Role[]) => void;
};

/**
 * Creating a role (its name only; permissions are ticked after) or renaming
 * a role created later (PRD 03 D3-37, D3-40, D3-57, D3-58; Roles design).
 * Mounted again for each opening, so it starts from the role's name.
 */
export function RoleNameDialog({ open, role, onClose, onSaved }: Props) {
    const { t } = useTranslation();
    const form = useForm<{ name: string }>({ name: role?.name ?? '' });
    const renaming = role !== null;

    const submit = (event: FormEvent) => {
        event.preventDefault();

        const name = form.data.name.trim();

        form.submit(renaming ? update(role.id) : store(), {
            preserveScroll: true,
            onSuccess: (page) => onSaved(name, page.props.roles as Role[]),
        });
    };

    return (
        <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
            <DialogContent showCloseButton={false}>
                <form
                    className="grid gap-4"
                    onSubmit={submit}
                    data-test="role-name-form"
                >
                    <DialogHeader>
                        <DialogTitle>
                            {renaming
                                ? t('roles.screen.rename_title')
                                : t('roles.screen.create')}
                        </DialogTitle>
                        <DialogDescription>
                            {t('roles.screen.create_subtitle')}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-2">
                        <Label htmlFor="role-name">
                            {t('roles.screen.name')}
                        </Label>
                        <Input
                            id="role-name"
                            placeholder={t('roles.screen.name_placeholder')}
                            value={form.data.name}
                            onChange={(event) =>
                                form.setData('name', event.target.value)
                            }
                            aria-invalid={form.errors.name !== undefined}
                        />
                        <InputError message={form.errors.name} />
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            {t('roles.screen.cancel')}
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {renaming
                                ? t('roles.screen.rename_submit')
                                : t('roles.screen.create_submit')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
