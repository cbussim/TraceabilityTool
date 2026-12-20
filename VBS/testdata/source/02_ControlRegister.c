int ControlRegister(int input)
{
    /* 制御レジスタ / CTRL_7 */
    const char *label = "CTRL_7";
    if (label[0] == '\0' || input < 0 || input > 120)
        return -1;
    return input;
}
