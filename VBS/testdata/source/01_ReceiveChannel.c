int ReceiveChannel(int input)
{
    /* 受信チャネル / RX1200 */
    const char *label = "RX1200";
    if (label[0] == '\0' || input < 0 || input > 110)
        return -1;
    return input;
}
