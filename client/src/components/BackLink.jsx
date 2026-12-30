import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { useSettings } from '../context/SettingsContext.jsx';

export default function BackLink() {
  const { t, list } = useSettings();
  return (
    <Link to="/" className="inline-flex min-h-12 items-center gap-2 font-medium text-cobalt">
      <ArrowLeft className="size-5 rtl:rotate-180" aria-hidden="true" />
      {t.back[list]}
    </Link>
  );
}
