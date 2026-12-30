export default function BrowserUtils(showModals) {
  this.showModals = showModals;

  this.navigateToDefaultMap = () => {
    window.location.href = "./index.html";
  };

  this.redirectToFirstMap = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("level");
    window.location.replace(url);
  };

  this.enableModals = () => {
    this.showModals = true;
  };

  this.disableModals = () => {
    this.showModals = false;
  };

  this.showMessage = (message, onClose) => {
    if (this.showModals) {
      const modal = document.getElementById("modal");
      document.getElementById("modal-content").innerHTML = message;
      if (onClose) {
        modal.addEventListener("close", () => onClose(), { once: true });
      }
      if (!modal.open) {
        modal.showModal();
      }
    } else {
      onClose && onClose();
    }
  };
}
