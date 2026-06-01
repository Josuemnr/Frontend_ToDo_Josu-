let _loginInProgress = false;

export function setLoginInProgress(value: boolean) {
  _loginInProgress = value;
}

export function isLoginInProgress() {
  return _loginInProgress;
}
