import React from 'react'

/** Login page. */
export const AdminLogo: React.FC = () => (
  <span className="admin-logo">
    Portfolio<span>.</span>
  </span>
)

/** Top left corner of every page. */
export const AdminIcon: React.FC = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img alt="" className="admin-icon" height={24} src="/favicon.svg?v=2" width={24} />
)
