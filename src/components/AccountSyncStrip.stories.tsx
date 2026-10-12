import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccountSyncStrip } from "./AccountSyncStrip";
import { Modal } from "./Modal";

const meta = {
  title: "Account/Optional sync",
  component: AccountSyncStrip,
  args: {
    connected: false,
    onConnect: () => undefined,
    onUnavailableAction: () => undefined,
  },
  parameters: {
    docs: {
      description: {
        component: "Optional GGG account sync stays unavailable until an approved OAuth client exists. Local planning and imports continue to work without an account.",
      },
    },
  },
  argTypes: {
    connected: { control: false },
    onConnect: { control: false },
    onUnavailableAction: { control: false },
  },
} satisfies Meta<typeof AccountSyncStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

function AccountSyncPlayground() {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="storybook-stage story-account-sync-stage">
      <AccountSyncStrip
        connected={false}
        onConnect={() => setShowDetails(true)}
        onUnavailableAction={() => setShowDetails(true)}
      />
      {showDetails && (
        <Modal title="PoE account sync" onClose={() => setShowDetails(false)}>
          <p>Sync is unavailable until this app has an approved GGG OAuth client.</p>
          <p>Build planning and local data stay available without an account.</p>
        </Modal>
      )}
    </div>
  );
}

export const OAuthNotConfigured: Story = {
  render: () => <AccountSyncPlayground />,
};
