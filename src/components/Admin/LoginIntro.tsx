import type { ServerProps } from 'payload'

import Image from 'next/image'
import React from 'react'

const LoginIntro: React.FC<Partial<ServerProps>> = ({ i18n }) => {
  const isFrench = i18n?.language !== 'en'

  return (
    <>
      <div aria-hidden="true" className="login-portrait">
        <Image alt="" fill priority sizes="50vw" src="/portrait-main.webp" />
      </div>
      <div className="login-intro">
        <h1>{isFrench ? 'Bon retour' : 'Welcome back'}</h1>
        <p>
          {isFrench
            ? 'Connectez-vous pour gérer votre portfolio.'
            : 'Log in to manage your portfolio.'}
        </p>
      </div>
    </>
  )
}

export default LoginIntro
