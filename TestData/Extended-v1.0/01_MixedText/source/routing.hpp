#pragma once
inline int RoutePacket(int n) {
  const char *tag = "A/B+7";
  return tag[0] ? n : 0;
}
