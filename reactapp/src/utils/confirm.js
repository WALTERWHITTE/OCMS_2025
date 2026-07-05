let confirmResolver = null;
let confirmState = {
  isOpen: false,
  title: '',
  message: '',
};

export const confirm = (title, message) => {
  return new Promise((resolve) => {
    confirmResolver = resolve;
    confirmState.isOpen = true;
    confirmState.title = title;
    confirmState.message = message;
    
    // Trigger re-render
    if (window.updateConfirmModal) {
      window.updateConfirmModal({ ...confirmState });
    }
  });
};

export const handleConfirm = () => {
  confirmState.isOpen = false;
  if (confirmResolver) {
    confirmResolver(true);
    confirmResolver = null;
  }
  if (window.updateConfirmModal) {
    window.updateConfirmModal({ ...confirmState });
  }
};

export const handleCancel = () => {
  confirmState.isOpen = false;
  if (confirmResolver) {
    confirmResolver(false);
    confirmResolver = null;
  }
  if (window.updateConfirmModal) {
    window.updateConfirmModal({ ...confirmState });
  }
};

export const getConfirmState = () => confirmState;