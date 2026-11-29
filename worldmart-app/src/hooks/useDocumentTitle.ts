import { useEffect } from 'react'

const SITE = 'WorldMart B2B'

/**
 * Sets the browser tab title for the current page.
 * Falls back to plain "WorldMart B2B" on unmount.
 *
 * @example
 * useDocumentTitle('Seller Dashboard')
 * // → "Seller Dashboard | WorldMart B2B"
 */
export function useDocumentTitle(pageTitle: string) {
  useEffect(() => {
    const prev = document.title
    document.title = pageTitle ? `${pageTitle} | ${SITE}` : SITE
    return () => {
      document.title = prev
    }
  }, [pageTitle])
}

