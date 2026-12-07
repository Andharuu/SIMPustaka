package id.pens.simpustaka.domain;

public class Student extends Member {

    public static final int LOAN_QUOTA = 3;
    public static final int LOAN_PERIOD_DAYS = 7;
    public static final long FINE_RATE_PER_DAY = 1_000L;

    public Student(String id, String name, String nim) {
        super(id, name, nim);
    }

    @Override
    public MemberType getType() {
        return MemberType.STUDENT;
    }

    @Override
    public int getLoanQuota() {
        return LOAN_QUOTA;
    }

    @Override
    public int getLoanPeriodDays() {
        return LOAN_PERIOD_DAYS;
    }

    @Override
    public long getFineRatePerDay() {
        return FINE_RATE_PER_DAY;
    }
}
