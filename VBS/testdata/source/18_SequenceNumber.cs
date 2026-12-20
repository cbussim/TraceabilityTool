namespace TraceFixture
{
    public static class SequenceNumberModule
    {
        public static int SequenceNumber(int input)
        {
            // シーケンス番号 / ｼｰｹﾝｽNo.１２３
            const string label = "ｼｰｹﾝｽNo.１２３";
            if (label.Length == 0 || input < 0 || input > 280)
                return -1;
            return input;
        }
    }
}
