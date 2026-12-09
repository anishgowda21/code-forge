package git

import (
	"context"
	"errors"
	"fmt"
	"os/exec"
	"slices"
	"strings"
)

func getBranchCommit(ctx context.Context, branchName, repoPath string) (string, error) {
	if err := ctx.Err(); err != nil {
		return "", err
	}

	arg := "refs/heads/" + branchName + "^{commit}"

	cmdArgs := []string{
		"git",
		"--git-dir=" + repoPath,
		"rev-parse",
		"--verify",
		"--quiet",
		arg,
	}

	output, err := run(ctx, cmdArgs)

	if err != nil {
		/*
			So I did couple of variations on this
			first was returning the actual stderr and checking if it has "fatal: Needed a single revision",
			had second thoughts on it and asked claude and it mentioned
			As per git source rev-parse --verify --quiet calls exit(1) and been like this for long time
			so checking error code while passing --quite is more safer and sturdier then string litral check
		*/
		var exitErr *exec.ExitError
		if errors.As(err, &exitErr) && exitErr.ExitCode() == 1 {
			return "", ErrRefNotExists
		}
		return "", fmt.Errorf("get branch commit error: %w", err)
	}

	output = strings.TrimSpace(output)

	return output, nil
}

func settleRefName(ctx context.Context, refName, repoPath string) (string, error) {
	if refName != "" {
		return refName, nil
	}

	refName, err := getDefaultRepoBranch(ctx, repoPath)
	if err != nil {
		return "", err
	}

	return refName, nil
}

func hasValidHead(ctx context.Context, repoPath string) (bool, error) {
	if err := ctx.Err(); err != nil {
		return false, err
	}

	cmdArgs := []string{
		"git",
		"--git-dir=" + repoPath,
		"rev-parse",
		"--verify",
		"--quiet",
		"HEAD",
	}

	if _, err := run(ctx, cmdArgs); err != nil {
		var exitErr *exec.ExitError
		if errors.As(err, &exitErr) && exitErr.ExitCode() == 1 {
			return false, nil
		}
		return false, fmt.Errorf("has valid head error: %w", err)
	}

	return true, nil
}

func findFirstBranch(ctx context.Context, repoPath string) (string, error) {
	if err := ctx.Err(); err != nil {
		return "", err
	}

	cmdArgs := []string{
		"git",
		"--git-dir=" + repoPath,
		"for-each-ref",
		"--format=%(refname)",
		"refs/heads/",
	}

	output, err := run(ctx, cmdArgs)
	if err != nil {
		return "", fmt.Errorf("list branches: %w", err)
	}

	refs := strings.TrimSpace(output)

	refList := strings.Split(refs, "\n")

	if slices.Contains(refList, "refs/heads/main") {
		return "refs/heads/main", nil
	}
	if slices.Contains(refList, "refs/heads/master") {
		return "refs/heads/master", nil
	}

	return refList[0], nil
}

func setHeadToBranch(ctx context.Context, repoPath, ref string) error {
	if err := ctx.Err(); err != nil {
		return err
	}

	cmdArgs := []string{
		"git",
		"--git-dir=" + repoPath,
		"symbolic-ref",
		"HEAD",
		ref,
	}

	if _, err := run(ctx, cmdArgs); err != nil {
		return fmt.Errorf("set HEAD to branch: %w", err)
	}

	return nil
}

func EnsureValidHead(ctx context.Context, repoPath string) error {
	if err := ctx.Err(); err != nil {
		return err
	}

	if err := ensureRepoExists(repoPath); err != nil {
		return err
	}

	exists, err := hasValidHead(ctx, repoPath)

	if err != nil {
		return err
	}

	if exists {
		return nil
	}

	branch, err := findFirstBranch(ctx, repoPath)

	if err != nil {
		return err
	}

	if branch == "" {
		return nil
	}

	err = setHeadToBranch(ctx, repoPath, branch)

	return err

}
