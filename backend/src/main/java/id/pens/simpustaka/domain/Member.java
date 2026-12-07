package id.pens.simpustaka.domain;

import id.pens.simpustaka.exception.ValidationException;

import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.Set;

public abstract class Member {

    protected final String id;
    protected String name;

    protected String identityNumber;
    private final Set<String> activeLoanIds = new LinkedHashSet<>();

    protected Member(String id, String name, String identityNumber) {
        if (id == null || id.isBlank()) {
            throw new ValidationException("ID anggota wajib diisi");
        }
        this.id = id.trim();
        setName(name);
        setIdentityNumber(identityNumber);
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        if (name == null || name.isBlank()) {
            throw new ValidationException("Nama anggota wajib diisi");
        }
        this.name = name.trim();
    }

    public String getIdentityNumber() {
        return identityNumber;
    }

    public void setIdentityNumber(String identityNumber) {
        if (identityNumber == null || identityNumber.isBlank()) {
            throw new ValidationException("Nomor identitas anggota wajib diisi");
        }
        this.identityNumber = identityNumber.trim();
    }

    public abstract MemberType getType();

    public abstract int getLoanQuota();

    public abstract int getLoanPeriodDays();

    public abstract long getFineRatePerDay();

    public int getActiveLoanCount() {
        return activeLoanIds.size();
    }

    public Set<String> getActiveLoanIds() {
        return Collections.unmodifiableSet(activeLoanIds);
    }

    public void addActiveLoan(String loanId) {
        if (loanId == null || loanId.isBlank()) {
            throw new ValidationException("ID transaksi wajib diisi");
        }
        activeLoanIds.add(loanId);
    }

    public void removeActiveLoan(String loanId) {
        activeLoanIds.remove(loanId);
    }

    public int getRemainingQuota() {
        return Math.max(0, getLoanQuota() - getActiveLoanCount());
    }

    public long calculateFine(int lateDays) {
        if (lateDays <= 0) {
            return 0L;
        }
        return getFineRatePerDay() * lateDays;
    }

    public String getCategoryLabel() {
        return getType().getLabel();
    }

    @Override
    public String toString() {
        return "Member{id='" + id + "', name='" + name + "', type=" + getType() + '}';
    }
}
