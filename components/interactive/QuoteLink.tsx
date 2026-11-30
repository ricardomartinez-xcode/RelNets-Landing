'use client';

import type { ReactNode } from 'react';

export default function QuoteLink({ index, children, label }: { index: number; children: ReactNode; label?: string }) {
  return <a href="#configurador" aria-label={label} onClick={() => window.dispatchEvent(new CustomEvent('relnets:quote-service', { detail: index }))}>{children}</a>;
}
