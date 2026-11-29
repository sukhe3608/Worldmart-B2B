// ============================================================
// Demo Role & Account Context — mock session state (not real auth)
// Sensitive business/personal data stays in memory only (security.md)
// ============================================================
import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Role, User, VerificationStatus, Notification } from '@/domain/types'
import { USERS, NOTIFICATIONS } from '@/fixtures/seed'

export interface BusinessProfileData {
  legalName: string
  tradeName: string
  businessType: string
  constitution: string
  gstin: string
  address: string
  city: string
  state: string
  pinCode: string
  contactName: string
  contactDesignation: string
  contactPhone: string
  contactEmail: string
  categories: string[]
  status: 'draft' | 'submitted'
  updatedAt?: string
}

export interface VerificationDoc {
  id: string
  docType: string
  fileName: string
  fileSizeLabel: string
  submittedAt: string
  status: VerificationStatus
  adminRemarks?: string
}

export interface PendingRegistration {
  phone: string
  email: string
  role: 'buyer' | 'seller' | 'both'
  loginMethod: 'otp' | 'password'
  mobileVerified: boolean
  emailVerified: boolean
}

interface DemoAuthCtx {
  currentUser: User | null
  currentRole: Role | null
  activePortalRole: 'buyer' | 'seller' | 'admin'
  pendingReg: PendingRegistration | null
  businessProfile: BusinessProfileData
  verificationDocs: VerificationDoc[]
  notifications: Notification[]
  switchRole: (role: Role) => void
  signInWithCredentials: (opts: { identifier: string; role: 'buyer' | 'seller' | 'both' }) => void
  signInOwnerAdmin: (ownerId: string, passcode: string) => boolean
  setActivePortalRole: (role: 'buyer' | 'seller' | 'admin') => void
  signOut: () => void
  startRegistration: (reg: Omit<PendingRegistration, 'mobileVerified' | 'emailVerified'>) => void
  completeVerification: (opts: { mobileVerified?: boolean; emailVerified?: boolean }) => void
  saveBusinessProfile: (data: BusinessProfileData) => void
  addOrReplaceVerificationDoc: (doc: Omit<VerificationDoc, 'id' | 'submittedAt'>, replaceId?: string) => void
  setDocStatusDemo: (id: string, status: VerificationStatus, remarks?: string) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
}

const DEFAULT_BUSINESS_PROFILE: BusinessProfileData = {
  legalName: 'PolyTech Polymers Private Limited',
  tradeName: 'PolyTech Polymers India',
  businessType: 'Manufacturer',
  constitution: 'Private Limited',
  gstin: '24AABCP1234F1Z5',
  address: 'Plot 14, GIDC Industrial Estate, Sachin',
  city: 'Surat',
  state: 'Gujarat',
  pinCode: '394230',
  contactName: 'Priya Mehta',
  contactDesignation: 'Director — Sales',
  contactPhone: '+91 91234 56789',
  contactEmail: 'priya.mehta@example.com',
  categories: ['CAT-09', 'CAT-04'],
  status: 'submitted',
  updatedAt: '2026-11-20T10:30:00Z',
}

const EMPTY_BUSINESS_PROFILE: BusinessProfileData = {
  legalName: '',
  tradeName: '',
  businessType: 'Manufacturer',
  constitution: 'Proprietorship',
  gstin: '',
  address: '',
  city: '',
  state: '',
  pinCode: '',
  contactName: '',
  contactDesignation: '',
  contactPhone: '',
  contactEmail: '',
  categories: [],
  status: 'draft',
}

const DEFAULT_VERIFICATION_DOCS: VerificationDoc[] = [
  {
    id: 'DOC-001',
    docType: 'GST Registration Certificate',
    fileName: 'polytech-gst-certificate.pdf',
    fileSizeLabel: '420 KB',
    submittedAt: '2026-11-18',
    status: 'verified',
    adminRemarks: 'GSTIN verified against business details (demo).',
  },
  {
    id: 'DOC-002',
    docType: 'Business PAN Card',
    fileName: 'polytech-pan-scan.jpg',
    fileSizeLabel: '310 KB',
    submittedAt: '2026-11-22',
    status: 'more_info_required',
    adminRemarks: 'Corner of document cropped; please upload a clear full-frame copy.',
  },
]

const DemoAuthContext = createContext<DemoAuthCtx>({} as DemoAuthCtx)

const ROLE_USER_MAP: Record<string, string> = {
  buyer: 'B-001',
  seller: 'S-001',
  both: 'U-003',
  admin: 'ADM-001',
}

export function DemoAuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null)
  const [customUser, setCustomUser] = useState<User | null>(null)
  const [currentRole, setCurrentRole] = useState<Role | null>(null)
  const [activePortalRole, setActivePortalRole] = useState<'buyer' | 'seller' | 'admin'>('buyer')
  const [pendingReg, setPendingReg] = useState<PendingRegistration | null>(null)
  const [businessProfile, setBusinessProfile] = useState<BusinessProfileData>(DEFAULT_BUSINESS_PROFILE)
  const [verificationDocs, setVerificationDocs] = useState<VerificationDoc[]>(DEFAULT_VERIFICATION_DOCS)
  const [notifications, setNotifications] = useState<Notification[]>(NOTIFICATIONS)

  const currentUser = customUser ?? (userId ? USERS.find(u => u.id === userId) ?? null : null)

  function switchRole(role: Role) {
    setCustomUser(null)
    const uid = ROLE_USER_MAP[role]
    setUserId(uid)
    setCurrentRole(role)
    if (role === 'admin') setActivePortalRole('admin')
    else if (role === 'seller') setActivePortalRole('seller')
    else setActivePortalRole('buyer')
    setBusinessProfile(DEFAULT_BUSINESS_PROFILE)
  }

  function signInWithCredentials(opts: { identifier: string; role: 'buyer' | 'seller' | 'both' }) {
    const clean = opts.identifier.trim()
    const matchedSeed = USERS.find(
      u => u.role === opts.role && (u.email?.toLowerCase() === clean.toLowerCase() || u.phone === clean),
    )
    if (matchedSeed) {
      setCustomUser(null)
      setUserId(matchedSeed.id)
      setCurrentRole(matchedSeed.role)
      setActivePortalRole(matchedSeed.role === 'seller' ? 'seller' : 'buyer')
      setBusinessProfile(DEFAULT_BUSINESS_PROFILE)
      return
    }
    const isEmail = clean.includes('@')
    const newUser: User = {
      id: `U-${opts.role.toUpperCase()}-DEMO`,
      name: isEmail ? clean.split('@')[0] : 'Business Member',
      phone: isEmail ? '+91 98765 00000' : clean,
      email: isEmail ? clean : undefined,
      role: opts.role,
      verificationStatus: opts.role === 'buyer' ? 'verified' : 'pending',
      profileCompletion: opts.role === 'buyer' ? 80 : 40,
      createdAt: new Date().toISOString(),
    }
    setUserId(null)
    setCustomUser(newUser)
    setCurrentRole(opts.role)
    setActivePortalRole(opts.role === 'seller' ? 'seller' : 'buyer')
    setBusinessProfile(
      opts.role === 'buyer'
        ? DEFAULT_BUSINESS_PROFILE
        : { ...EMPTY_BUSINESS_PROFILE, contactPhone: newUser.phone, contactEmail: newUser.email ?? '' },
    )
  }

  function signInOwnerAdmin(ownerId: string, passcode: string): boolean {
    if (ownerId.trim().toLowerCase() === 'admin@worldmart.demo' && passcode.trim() === 'owner123') {
      switchRole('admin')
      return true
    }
    return false
  }

  function signOut() {
    setUserId(null)
    setCustomUser(null)
    setCurrentRole(null)
    setPendingReg(null)
  }

  function startRegistration(reg: Omit<PendingRegistration, 'mobileVerified' | 'emailVerified'>) {
    setPendingReg({ ...reg, mobileVerified: false, emailVerified: false })
  }

  function completeVerification(opts: { mobileVerified?: boolean; emailVerified?: boolean }) {
    setPendingReg(prev => {
      if (!prev) return prev
      const updated = { ...prev, ...opts }
      if (updated.mobileVerified) {
        const newRole = updated.role
        const newUser: User = {
          id: 'U-DEMO-NEW',
          name: updated.email ? updated.email.split('@')[0] : 'New Business User',
          phone: updated.phone,
          email: updated.email || undefined,
          role: newRole,
          verificationStatus: 'pending',
          profileCompletion: 35,
          createdAt: new Date().toISOString(),
        }
        setCustomUser(newUser)
        setCurrentRole(newRole)
        setActivePortalRole(newRole === 'seller' ? 'seller' : 'buyer')
        setBusinessProfile({
          ...EMPTY_BUSINESS_PROFILE,
          contactPhone: updated.phone,
          contactEmail: updated.email,
        })
      }
      return updated
    })
  }

  function saveBusinessProfile(data: BusinessProfileData) {
    setBusinessProfile({ ...data, updatedAt: new Date().toISOString() })
    if (customUser && data.status === 'submitted') {
      setCustomUser({
        ...customUser,
        name: data.contactName || customUser.name,
        profileCompletion: 75,
      })
    }
  }

  function addOrReplaceVerificationDoc(
    doc: Omit<VerificationDoc, 'id' | 'submittedAt'>,
    replaceId?: string,
  ) {
    const nowDate = new Date().toISOString().slice(0, 10)
    if (replaceId) {
      setVerificationDocs(prev =>
        prev.map(d =>
          d.id === replaceId
            ? { ...d, ...doc, submittedAt: nowDate, status: 'pending', adminRemarks: 'Resubmitted for review (demo).' }
            : d
        )
      )
    } else {
      const next: VerificationDoc = {
        ...doc,
        id: `DOC-${String(verificationDocs.length + 1).padStart(3, '0')}`,
        submittedAt: nowDate,
      }
      setVerificationDocs(prev => [next, ...prev])
    }
  }

  function setDocStatusDemo(id: string, status: VerificationStatus, remarks?: string) {
    setVerificationDocs(prev =>
      prev.map(d => (d.id === id ? { ...d, status, adminRemarks: remarks } : d))
    )
  }

  function markNotificationRead(id: string) {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)))
  }

  function markAllNotificationsRead() {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  return (
    <DemoAuthContext.Provider
      value={{
        currentUser,
        currentRole,
        activePortalRole,
        pendingReg,
        businessProfile,
        verificationDocs,
        notifications,
        switchRole,
        signInWithCredentials,
        signInOwnerAdmin,
        setActivePortalRole,
        signOut,
        startRegistration,
        completeVerification,
        saveBusinessProfile,
        addOrReplaceVerificationDoc,
        setDocStatusDemo,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </DemoAuthContext.Provider>
  )
}

export const useDemoAuth = () => useContext(DemoAuthContext)
