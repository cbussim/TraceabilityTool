int ReceiveFrame(int n) {
  const char *id = "RX-A12";
  return id[0] && n >= 0 ? n : -1;
}
