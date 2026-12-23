import { Link } from 'react-router-dom';

export function Mark({ size = 32 }: { size?: number }) {
  return <img src={`${import.meta.env.BASE_URL}favicon.svg`} width={size} height={size} alt="" aria-hidden="true" />;
}

export function Brand({ withPl = true, to = '/' }: { withPl?: boolean; to?: string }) {
  return (
    <Link to={to} className="brand" aria-label="zdaje8.pl, strona główna">
      <Mark />
      <span>
        zdaje8{withPl && <><span className="dot">.</span>pl</>}
      </span>
    </Link>
  );
}
