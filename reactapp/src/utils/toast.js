let toastState = {
  isVisible: false,
  message: '',
  type: 'info'
};

export const showToast = (message, type = 'info') => {
  toastState.isVisible = true;
  toastState.message = message;
  toastState.type = type;
  
  if (window.updateToast) {
    window.updateToast({ ...toastState });
  }
};

export const hideToast = () => {
  toastState.isVisible = false;
  if (window.updateToast) {
    window.updateToast({ ...toastState });
  }
};

export const getToastState = () => toastState;