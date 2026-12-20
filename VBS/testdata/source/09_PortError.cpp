int PortError(int input)
{
    /* ポート異常 / ERR@PORT:2 */
    const char *label = "ERR@PORT:2";
    if (label[0] == '\0' || input < 0 || input > 190)
        return -1;
    return input;
}
