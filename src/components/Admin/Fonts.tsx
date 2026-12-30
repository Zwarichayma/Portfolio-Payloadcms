import { GeistSans } from 'geist/font/sans'
import { Newsreader } from 'next/font/google'
import React from 'react'

const newsreader = Newsreader({ display: 'swap', subsets: ['latin'] })

/** Gives the admin panel the fonts of the site, as variables read by custom.scss. */
const AdminFonts: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <style>{`:root{--admin-sans:${GeistSans.style.fontFamily};--admin-serif:${newsreader.style.fontFamily}}`}</style>
    {children}
  </>
)

export default AdminFonts
