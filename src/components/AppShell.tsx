import { useNavigate } from 'react-router-dom';
import { Outlet, useLocation } from 'react-router-dom';
import { Button, Layout, Menu, Tag } from 'tdesign-react';
import { T } from '../i18n/T';
import { LanguageSwitcher } from './LanguageSwitcher';

const { Header, Aside, Content, Footer } = Layout;
const { MenuItem } = Menu;

const APP_VERSION = '0.9.0';

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Layout className="shell">
      <Header className="shell__header">
        <div className="shell__brand">
          <span className="shell__logo" aria-hidden="true">
            MS
          </span>
          <div>
            <div className="shell__product">
              <T k="layout:header.product" />
            </div>
            <div className="shell__tagline">
              <T k="common:app.tagline" />
            </div>
          </div>
          <Tag theme="success" variant="light">
            <T k="layout:header.badge" />
          </Tag>
        </div>
        <div className="shell__actions">
          <LanguageSwitcher />
          <Button
            theme="default"
            variant="text"
            onClick={() => navigate('/login', { state: { loggedOut: true } })}
          >
            <T k="auth:actions.logout" />
          </Button>
        </div>
      </Header>

      <Layout>
        <Aside className="shell__aside">
          <div className="shell__aside-title">
            <T k="layout:sidebar.title" />
          </div>
          <Menu value={location.pathname} theme="light" onChange={(value) => navigate(String(value))}>
            <MenuItem value="/workbench">
              <T k="layout:nav.workbench" />
            </MenuItem>
            <MenuItem value="/members">
              <T k="layout:nav.members" />
            </MenuItem>
            <MenuItem value="/opportunities">
              <T k="layout:nav.opportunities" />
            </MenuItem>
            <MenuItem value="/settings">
              <T k="layout:nav.settings" />
            </MenuItem>
            <MenuItem value="/login">
              <T k="layout:nav.login" />
            </MenuItem>
          </Menu>
        </Aside>

        <Layout>
          <Content className="shell__content">
            <Outlet />
          </Content>
          <Footer className="shell__footer">
            <span>
              <T k="layout:footer.note" />
            </span>
            <span>
              <T k="layout:footer.version" values={{ version: APP_VERSION }} />
            </span>
          </Footer>
        </Layout>
      </Layout>
    </Layout>
  );
}
