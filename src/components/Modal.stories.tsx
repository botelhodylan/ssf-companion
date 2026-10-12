import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Modal } from "./Modal";

const meta = {
  title: "Components/Modal",
  component: Modal,
  args: {
    title: "Review imported build",
    onClose: () => undefined,
    children: <p>Review the imported build details before saving them to a local character.</p>,
  },
  parameters: {
    docs: {
      description: {
        component: "Shared dialog with a persistent title and optional footer, a scrollable body, Escape and backdrop dismissal, a focus trap, and focus restoration.",
      },
    },
  },
  argTypes: {
    title: { control: false },
    onClose: { control: false },
    children: { control: false },
    footer: { control: false },
    returnFocusTo: { control: false },
    returnFocusToRef: { control: false },
  },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

function ModalPlayground() {
  const [open, setOpen] = useState(true);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="storybook-stage story-modal-stage">
      <button className="storybook-modal-launcher" ref={triggerRef} type="button" onClick={() => setOpen(true)}>
        Open import review
      </button>
      {open && (
        <Modal
          title="Review imported build"
          onClose={() => setOpen(false)}
          returnFocusToRef={triggerRef}
          footer={<><button className="button button-quiet" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="button button-primary" type="button" onClick={() => setOpen(false)}>Save build</button></>}
        >
          <p>Review the imported build details before saving them to a local character.</p>
          <label htmlFor="storybook-build-name">Build name</label>
          <input id="storybook-build-name" defaultValue="Demo build" data-dialog-initial-focus="true" />
          <p>Imported facts are a snapshot of the provided Path of Building export. They are not refreshed from the game or an online account.</p>
        </Modal>
      )}
    </div>
  );
}

export const ReviewDialog: Story = {
  render: () => <ModalPlayground />,
};
