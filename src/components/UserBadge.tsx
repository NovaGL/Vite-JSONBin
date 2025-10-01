import { useState } from 'react';
import { Menu, MenuTrigger, MenuPopover, MenuList, MenuItem, MenuDivider } from '@fluentui/react-components';
import { Person24Regular, SignOut20Regular, Settings20Regular } from '@fluentui/react-icons';
import './UserBadge.css';

interface UserBadgeProps {
  demoMode?: boolean;
  onLogout?: () => void;
  onSettings?: () => void;
}

export default function UserBadge({ demoMode = false, onLogout, onSettings }: UserBadgeProps) {
  const [displayName] = useState(demoMode ? 'Demo Mode' : 'Admin User');
  const [email] = useState(demoMode ? 'demo@contoso.com' : 'admin@contoso.com');

  return (
    <Menu>
      <MenuTrigger disableButtonEnhancement>
        <button className="btn btn--ghost user-badge-button">
          <Person24Regular />
          <span>{displayName}</span>
        </button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList className="user-badge-menu">
          <div className="user-badge-menu-header">
            <div className="user-badge-menu-name">{displayName}</div>
            <div className="user-badge-menu-email">{email}</div>
          </div>
          <MenuDivider />
          {onSettings && (
            <MenuItem icon={<Settings20Regular />} onClick={onSettings}>
              Settings
            </MenuItem>
          )}
          <MenuItem icon={<SignOut20Regular />} onClick={onLogout}>
            Disconnect
          </MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
}