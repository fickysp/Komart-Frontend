const confirmBox = document.getElementById("confirmModal");
const confirmModal = new bootstrap.Modal(confirmBox);
const confirmBtn = document.getElementById("confirmBtn");

let confirmAction = null;

function askConfirm(title, text, buttonText, onConfirm) {
  document.getElementById("confirmTitle").textContent = title;
  document.getElementById("confirmText").textContent = text;
  confirmBtn.textContent = buttonText;
  confirmAction = onConfirm;
  confirmModal.show();
}

confirmBtn.addEventListener("click", function () {
  confirmModal.hide();
  if (confirmAction !== null) {
    confirmAction();
  }
});
