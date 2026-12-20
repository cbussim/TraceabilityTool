unsigned int f(const unsigned char *a, int n) {
  unsigned int x = 0;
  for (int i=0; i<n; ++i) x ^= a[i];
  return x;
}
