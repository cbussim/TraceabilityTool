int ReadPacket(int n) { const char *tag="PKT-Q92"; return tag[0]?n:0; }
int ParsePayload(int n) { const char *tag="PAY-Q93"; return n<0?0:tag[0]+n; }
