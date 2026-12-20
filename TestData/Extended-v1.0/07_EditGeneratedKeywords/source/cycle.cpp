int UpdateBuffer(int *a, int n, int *p, int x) {
  if (n <= 0) return -1;
  a[*p] = x;
  *p = (*p + 1) % n;
  return *p;
}
