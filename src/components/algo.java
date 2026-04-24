public class BankersLogic {

    public static void main(String[] args) {


        // Need matrix
        int[][] need = new int[n][m];

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                need[i][j] = max[i][j] - alloc[i][j];
            }
        }

        boolean[] finished = new boolean[n];
        int[] safeSeq = new int[n];
        int index = 0;

        // Banker's Logic
        for (int count = 0; count < n; count++) {

            for (int i = 0; i < n; i++) {

                if (!finished[i]) {

                    int j;
                    for (j = 0; j < m; j++) {
                        if (need[i][j] > avail[j]) {
                            break;
                        }
                    }

                    // If all needs satisfied
                    if (j == m) {

                        for (int k = 0; k < m; k++) {
                            avail[k] += alloc[i][k];
                        }

                        safeSeq[index++] = i;
                        finished[i] = true;
                    }
                }
            }
        }

        // Check safe state
        boolean safe = true;
        for (boolean f : finished) {
            if (!f) {
                safe = false;
                break;
            }
        }

        if (safe) {
            System.out.println("SAFE STATE");
            System.out.print("Sequence: ");
            for (int i = 0; i < n; i++) {
                System.out.print("P" + safeSeq[i] + " ");
            }
        } else {
            System.out.println("NOT SAFE");
        }
    }
}