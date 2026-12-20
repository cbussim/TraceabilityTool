namespace TraceFixture
{
    public static class ReservedSeparatorsModule
    {
        public static int ReservedSeparators(int input)
        {
            // 区切り記号 / A|B~C
            const string label = "A|B~C";
            if (label.Length == 0 || input < 0 || input > 300)
                return -1;
            return input;
        }
    }
}
