from huggingface_hub import login


def login_to_huggingface(token: str | None) -> None:
    if not token:
        return

    login(
        token=token,
        add_to_git_credential=False,
        skip_if_logged_in=True,
    )
