import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import InputError from '@/components/input-error';

describe('InputError', () => {
    it('shows the message when there is one', () => {
        render(<InputError message="The name field is required." />);

        expect(
            screen.getByText('The name field is required.'),
        ).toBeInTheDocument();
    });

    it('renders nothing without a message', () => {
        const { container } = render(<InputError />);

        expect(container).toBeEmptyDOMElement();
    });
});
