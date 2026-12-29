import { ReactNode, useContext, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import classNames from 'classnames'
import { CircleCheck, LoaderCircle, LogIn, LogOut, Store } from 'lucide-react'
import { Runner } from 'common/types'
import FeatureCard from 'frontend/components/UI/FeatureCard'
import Badge from 'frontend/components/UI/Badge'
import Button from 'frontend/components/UI/Button'
import Icon from 'frontend/components/UI/Icon'
import StoreBadge from 'frontend/components/UI/StoreBadge'
import ContextProvider from 'frontend/state/ContextProvider'
import './index.css'

export interface StoreCardProps {
  storeKey: string
  runner: Runner
  title: string
  description: string
  isLoggedIn: boolean
  user?: string
  loginUrl?: string
  storeRoute: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  logout: () => any
  /** Primary login via a custom action (e.g. a modal) instead of loginUrl */
  loginAction?: () => void
  alternativeLoginAction?: () => void
  disabled?: boolean
}

const maxNameLength = 20

export default function StoreCard({
  storeKey,
  runner,
  title,
  description,
  isLoggedIn,
  user,
  loginUrl,
  storeRoute,
  logout,
  loginAction,
  alternativeLoginAction,
  disabled = false
}: StoreCardProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { showDialogModal } = useContext(ContextProvider)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const openStore = () => {
    void navigate(storeRoute)
  }

  const login = () => {
    if (loginAction) loginAction()
    else if (loginUrl) void navigate(loginUrl)
  }

  async function performLogout() {
    setIsLoggingOut(true)
    await logout()
    setIsLoggingOut(false)
  }

  function handleLogout() {
    showDialogModal({
      title: t('login.logout_confirm.title', 'Log out?'),
      message: t(
        'login.logout_confirm.message',
        'Are you sure you want to log out of {{store}}?',
        { store: title }
      ),
      buttons: [
        {
          text: t('userselector.logout', 'Logout'),
          onClick: () => {
            void performLogout()
          }
        },
        { text: t('button.cancel', 'Cancel') }
      ],
      type: 'MESSAGE'
    })
  }

  const displayName = user
    ? String(user).slice(0, maxNameLength) +
      (String(user).length > maxNameLength ? '...' : '')
    : ''

  const status: ReactNode = (
    <Badge
      variant="success"
      glyph={CircleCheck}
      className="storeCard__status"
      title={user ? String(user) : undefined}
    >
      {displayName
        ? t('login.status.connected_as', 'Connected as {{user}}', {
            user: displayName
          })
        : t('login.status.connected', 'Connected')}
    </Badge>
  )

  const browseStoreButton = (
    <Button
      variant={isLoggedIn ? 'secondary' : 'tertiary'}
      size={isLoggedIn ? 'md' : 'sm'}
      icon={<Icon glyph={Store} size="md" />}
      disabled={disabled}
      onClick={openStore}
      className="storeCard__browse"
    >
      {t('login.browse_store', 'Browse store')}
    </Button>
  )

  if (!isLoggedIn) {
    return (
      <div className={classNames('storeRow', storeKey, { disabled })}>
        <StoreBadge runner={runner} className="storeRow__badge" />
        <div className="storeRow__body">
          <h3 className="storeRow__title">{title}</h3>
          <p className="storeRow__description">{description}</p>
        </div>
        <div className="storeRow__actions">
          {alternativeLoginAction && (
            <Button
              variant="link"
              size="sm"
              disabled={disabled}
              onClick={alternativeLoginAction}
              className="storeRow__alternativeLogin"
            >
              {t('login.alternative_method', 'Alternative login')}
            </Button>
          )}
          {browseStoreButton}
          <Button
            variant="secondary"
            size="sm"
            icon={<Icon glyph={LogIn} size="md" />}
            disabled={disabled}
            onClick={login}
            className="storeRow__login"
          >
            {t('login.button', 'Log in')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={classNames('storeCard', storeKey, { disabled })}>
      <FeatureCard
        className="storeCard__card"
        layout="stacked"
        icon={<StoreBadge runner={runner} className="storeCard__badge" />}
        title={title}
        description={description}
        meta={status}
        action={
          <div className="storeCard__actions">
            <div className="storeCard__actionRow">
              {browseStoreButton}
              <Button
                variant="tertiary"
                size="md"
                icon={
                  <Icon
                    glyph={isLoggingOut ? LoaderCircle : LogOut}
                    size="md"
                    className={isLoggingOut ? 'lucide-spin' : undefined}
                  />
                }
                disabled={isLoggingOut}
                onClick={handleLogout}
                className="storeCard__logout"
              >
                {isLoggingOut
                  ? `${t('userselector.logging_out', 'Logging out')}...`
                  : t('userselector.logout', 'Logout')}
              </Button>
            </div>
          </div>
        }
      />
    </div>
  )
}
