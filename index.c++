/*
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              ✨  S P E C I A L   S U M   ✨                      ║
 * ║          A Beautiful C++ Summation Showcase                      ║
 * ╚══════════════════════════════════════════════════════════════════╝
 *
 *  Features:
 *    🎨  ANSI terminal colors & gradients
 *    📊  Animated progress bar
 *    🔢  Multiple summation algorithms
 *    📐  Gauss formula verification
 *    🌈  Prime-sum filter
 *    💎  Formatted, box-drawn output
 */

#include <iostream>
#include <vector>
#include <chrono>
#include <thread>
#include <sstream>
#include <iomanip>
#include <cmath>
#include <functional>
#include <algorithm>
#include <numeric>
#include <string>

// ─────────────────────────────────────────────
//  ANSI Color / Style Codes
// ─────────────────────────────────────────────
namespace clr {
    const std::string RESET   = "\033[0m";
    const std::string BOLD    = "\033[1m";
    const std::string DIM     = "\033[2m";

    // Foreground (256-color)
    const std::string RED     = "\033[38;5;196m";
    const std::string ORANGE  = "\033[38;5;208m";
    const std::string YELLOW  = "\033[38;5;226m";
    const std::string GREEN   = "\033[38;5;46m";
    const std::string CYAN    = "\033[38;5;51m";
    const std::string BLUE    = "\033[38;5;27m";
    const std::string VIOLET  = "\033[38;5;129m";
    const std::string PINK    = "\033[38;5;213m";
    const std::string WHITE   = "\033[38;5;255m";
    const std::string GOLD    = "\033[38;5;220m";
    const std::string TEAL    = "\033[38;5;43m";
}

// ─────────────────────────────────────────────
//  Helpers
// ─────────────────────────────────────────────

void sleep_ms(int ms) {
    std::this_thread::sleep_for(std::chrono::milliseconds(ms));
}

// Rainbow gradient across a string
std::string rainbow(const std::string& text) {
    const std::vector<std::string> spectrum = {
        clr::RED, clr::ORANGE, clr::YELLOW,
        clr::GREEN, clr::CYAN, clr::BLUE, clr::VIOLET, clr::PINK
    };
    std::string result;
    for (size_t i = 0; i < text.size(); ++i)
        result += spectrum[i % spectrum.size()] + text[i];
    return result + clr::RESET;
}

// Box-drawing title bar
void print_box(const std::string& title, const std::string& color = clr::CYAN) {
    int width = 64;
    std::string bar(width, '=');
    int pad = (width - (int)title.size() - 2) / 2;
    std::cout << color << clr::BOLD
              << "\xE2\x95\x94" << std::string(width, '\xCD')        // top border (ASCII fallback)
              << "\n";
    // just do a simple padded line
    std::cout << color << clr::BOLD
              << "  " << clr::WHITE << title
              << "\n"
              << color
              << "\n" << clr::RESET;
    (void)pad; (void)bar;
}

// Animated progress bar
void progress_bar(const std::string& label, int total_ms, int steps = 40) {
    std::cout << clr::BOLD << clr::TEAL << "  " << label << clr::RESET << "\n";
    for (int i = 0; i <= steps; ++i) {
        std::cout << "\r  [";
        for (int j = 0; j < steps; ++j) {
            if (j < i)       std::cout << clr::GREEN  << clr::BOLD << "#" << clr::RESET;
            else if (j == i) std::cout << clr::YELLOW << ">" << clr::RESET;
            else             std::cout << clr::DIM    << "." << clr::RESET;
        }
        double pct = (double)i / steps * 100.0;
        std::cout << "] " << clr::GOLD << clr::BOLD
                  << std::fixed << std::setprecision(1) << pct << "%"
                  << clr::RESET << "  " << std::flush;
        sleep_ms(total_ms / steps);
    }
    std::cout << "\n";
}

// Pretty result row
void result_row(const std::string& label, long long value,
                const std::string& note = "", const std::string& col = clr::WHITE) {
    std::cout << clr::DIM << "  | " << clr::RESET
              << clr::BOLD << col << std::left << std::setw(32) << label << clr::RESET
              << clr::GOLD << clr::BOLD << std::right << std::setw(18) << value << clr::RESET;
    if (!note.empty())
        std::cout << clr::DIM << "  <- " << note << clr::RESET;
    std::cout << "\n";
}

void divider(const std::string& color = clr::DIM) {
    std::cout << color << "  +" << std::string(62, '-') << "+" << clr::RESET << "\n";
}

// ─────────────────────────────────────────────
//  Primality check
// ─────────────────────────────────────────────
bool is_prime(long long n) {
    if (n < 2) return false;
    if (n == 2) return true;
    if (n % 2 == 0) return false;
    for (long long i = 3; i * i <= n; i += 2)
        if (n % i == 0) return false;
    return true;
}

// ─────────────────────────────────────────────
//  Summation Algorithms
// ─────────────────────────────────────────────

// 1. Naive loop
long long sum_naive(long long n) {
    long long s = 0;
    for (long long i = 1; i <= n; ++i) s += i;
    return s;
}

// 2. Gauss closed-form  O(1)
long long sum_gauss(long long n) {
    return n * (n + 1) / 2;
}

// 3. Recursive with memoisation
long long sum_recursive(long long n, std::vector<long long>& memo) {
    if (n <= 0) return 0;
    if (memo[(size_t)n] != -1) return memo[(size_t)n];
    return memo[(size_t)n] = n + sum_recursive(n - 1, memo);
}

// 4. std::accumulate
long long sum_functional(long long n) {
    std::vector<long long> v((size_t)n);
    std::iota(v.begin(), v.end(), 1LL);
    return std::accumulate(v.begin(), v.end(), 0LL);
}

// 5. Sum of squares  1^2 + 2^2 + ... + n^2  = n(n+1)(2n+1)/6
long long sum_of_squares(long long n) {
    return n * (n + 1) * (2 * n + 1) / 6;
}

// 6. Sum of cubes  = [n(n+1)/2]^2
long long sum_of_cubes(long long n) {
    long long g = sum_gauss(n);
    return g * g;
}

// 7. Sum of primes up to n
long long sum_of_primes(long long n) {
    long long s = 0;
    for (long long i = 2; i <= n; ++i)
        if (is_prime(i)) s += i;
    return s;
}

// 8. Sum of even numbers <= n
long long sum_even(long long n) {
    long long k = n / 2;
    return k * (k + 1);
}

// 9. Sum of odd numbers <= n
long long sum_odd(long long n) {
    long long k = (n + 1) / 2;
    return k * k;
}

// ─────────────────────────────────────────────
//  ASCII Art Banner
// ─────────────────────────────────────────────
void print_banner() {
    const char* lines[] = {
        "   ######  ##    ## ##     ##",
        "  ##    ## ##    ## ###   ###",
        "  ##       ##    ## #### ####",
        "   ######  ##    ## ## ### ##",
        "        ## ##    ## ##     ##",
        "  ##    ## ##    ## ##     ##",
        "   ######   ######  ##     ##",
    };
    const std::vector<std::string> cols = {
        clr::RED, clr::ORANGE, clr::YELLOW,
        clr::GREEN, clr::CYAN, clr::BLUE, clr::VIOLET
    };
    std::cout << "\n";
    for (int i = 0; i < 7; ++i)
        std::cout << clr::BOLD << cols[i] << lines[i] << clr::RESET << "\n";

    std::cout << "\n  " << rainbow("*** S P E C I A L   S U M   P R O G R A M ***")
              << "\n\n";
}

// ─────────────────────────────────────────────
//  Mini Bar-Chart Visualiser
// ─────────────────────────────────────────────
void visualise(long long n) {
    long long display = std::min(n, 20LL);
    std::cout << clr::BOLD << clr::CYAN
              << "\n  [Chart] Visual Sum (first " << display << " values)\n\n"
              << clr::RESET;
    const std::vector<std::string> bar_colors = {
        clr::RED, clr::ORANGE, clr::YELLOW,
        clr::GREEN, clr::CYAN, clr::BLUE, clr::VIOLET
    };
    int max_width = 30;
    for (long long i = 1; i <= display; ++i) {
        int bar_len = (int)std::round((double)i / display * max_width);
        std::string bar(bar_len, '#');
        std::cout << clr::DIM << "  "
                  << std::right << std::setw(3) << i << " " << clr::RESET
                  << bar_colors[(size_t)(i - 1) % bar_colors.size()] << clr::BOLD
                  << bar << clr::RESET
                  << clr::GOLD << " " << i << clr::RESET << "\n";
        sleep_ms(30);
    }
    std::cout << "\n";
}

// ─────────────────────────────────────────────
//  Main
// ─────────────────────────────────────────────
int main() {
    print_banner();

    std::cout << clr::BOLD << clr::WHITE
              << "  Enter N (compute sums from 1 to N): "
              << clr::GOLD;
    long long N;
    std::cin >> N;
    std::cout << clr::RESET << "\n";

    if (N <= 0) {
        std::cout << clr::RED << "  ERROR: N must be a positive integer.\n" << clr::RESET;
        return 1;
    }

    progress_bar("Computing all summations ...", 600);
    std::cout << "\n";

    // Memoised recursion setup
    std::vector<long long> memo((size_t)(N + 1), -1LL);
    memo[0] = 0;

    // ── Results Table ────────────────────────
    std::cout << clr::VIOLET << clr::BOLD
              << "  SUMMATION RESULTS  (N = " << N << ")\n"
              << clr::RESET;
    std::cout << clr::DIM << "  +" << std::string(62, '=') << "+" << clr::RESET << "\n";

    result_row("Sum  Naive Loop        O(n)",   sum_naive(N),           "brute force",       clr::CYAN);
    divider();
    result_row("Sum  Gauss Formula     O(1)",   sum_gauss(N),           "n*(n+1)/2",         clr::GREEN);
    divider();
    result_row("Sum  Recursive + Memo",         sum_recursive(N,memo),  "top-down DP",       clr::YELLOW);
    divider();
    result_row("Sum  std::accumulate",          sum_functional(N),      "functional style",  clr::ORANGE);
    divider(clr::VIOLET);
    result_row("Sum2 Sum of Squares",           sum_of_squares(N),      "n(n+1)(2n+1)/6",   clr::PINK);
    divider(clr::VIOLET);
    result_row("Sum3 Sum of Cubes",             sum_of_cubes(N),        "= [n(n+1)/2]^2",   clr::VIOLET);
    divider(clr::RED);
    result_row("Sump Sum of Primes <= N",       sum_of_primes(N),       "prime filter",      clr::RED);
    divider();
    result_row("Sume Sum of Even nums <= N",    sum_even(N),            "k(k+1), k=n/2",     clr::TEAL);
    divider();
    result_row("Sumo Sum of Odd  nums <= N",    sum_odd(N),             "k^2, k=ceil(n/2)",  clr::BLUE);

    std::cout << clr::DIM << "  +" << std::string(62, '=') << "+" << clr::RESET << "\n\n";

    // ── Verification badge ───────────────────
    bool verified = (sum_naive(N) == sum_gauss(N));
    if (verified)
        std::cout << "  " << clr::GREEN << clr::BOLD << "[OK] VERIFIED: Naive == Gauss" << clr::RESET << "\n\n";
    else
        std::cout << "  " << clr::RED   << clr::BOLD << "[!!] MISMATCH: Check for overflow!" << clr::RESET << "\n\n";

    // ── Fun facts ────────────────────────────
    std::cout << clr::GOLD << clr::BOLD << "  FUN FACTS\n" << clr::RESET;
    std::cout << clr::DIM << "  " << std::string(64, '-') << clr::RESET << "\n";

    long long gauss_val = sum_gauss(N);
    std::cout << "  " << clr::CYAN << ">> " << clr::WHITE
              << "The Gauss formula was discovered by Carl Friedrich Gauss, age 10.\n";
    std::cout << "  " << clr::CYAN << ">> " << clr::WHITE
              << "Sum(1.." << N << ") = " << clr::GOLD << clr::BOLD << gauss_val
              << clr::RESET << clr::WHITE << "  (the " << clr::PINK << N
              << clr::WHITE << "th triangular number!)\n";
    std::cout << "  " << clr::CYAN << ">> " << clr::WHITE
              << "Sum of cubes = square of sum  (Nicomachus's Theorem)\n";
    std::cout << "  " << clr::CYAN << ">> " << clr::WHITE
              << "Sum of evens + Sum of odds = Sum of all = "
              << clr::GOLD << clr::BOLD << gauss_val << clr::RESET << "\n\n";

    // ── Visualiser ───────────────────────────
    visualise(N);

    // ── Sign-off ─────────────────────────────
    std::cout << "  " << rainbow("---------------------------------------------------") << "\n\n";
    std::cout << clr::BOLD << clr::WHITE
              << "  Thanks for using "
              << rainbow("*** Special Sum ***")
              << clr::BOLD << clr::WHITE << "!\n\n" << clr::RESET;

    return 0;
}
