import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { consumeReturnPath, consumeSilentFlag } from '../auth/oidc';
import { useLang } from '../hooks/useLang';

export default function AuthCallback() {
  const { pick } = useLang();
  const { completeLogin } = useAuth();
  const { search } = useLocation();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const silent = consumeSilentFlag();
    const returnPath = silent ? consumeReturnPath() : null;
    completeLogin(search)
      .then(() => navigate(returnPath ?? '/dashboard', { replace: true }))
      .catch(() => {
        if (silent) navigate('/login', { replace: true });
        else setFailed(true);
      });
  }, [completeLogin, navigate, search]);

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      {failed ? (
        <>
          <p className="text-strong">
            {pick({ ko: '로그인을 완료하지 못했습니다.', en: 'Sign-in could not be completed.' })}
          </p>
          <Link to="/login" className="text-accent underline underline-offset-4">
            {pick({ ko: '다시 로그인', en: 'Try again' })}
          </Link>
        </>
      ) : (
        <p className="text-muted">{pick({ ko: '로그인 확인 중…', en: 'Signing you in…' })}</p>
      )}
    </section>
  );
}
