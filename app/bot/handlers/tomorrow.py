from datetime import (
    datetime,
    timedelta,
)

from aiogram import Router
from aiogram.filters import Command
from aiogram.types import Message

from app.database.user_repository import (
    get_user_group,
)

from app.bot.keyboards.group_years import (
    get_years_keyboard,
)

from app.bot.services.formatter import (
    format_lessons,
)

from app.services.schedule_service import (
    get_lessons_by_date,
)

from app.database.user_repository import (
    increase_command,
)

from app.bot.services.formatter import (
    format_lessons,
    get_tomorrow_no_lessons,
)

router = Router()


@router.message(
    Command("tomorrow")
)
async def tomorrow_handler(
    message: Message,
):

    increase_command('tomorrow')
    group = get_user_group(
        message.from_user.id
    )

    if group is None:

        await message.answer(
            "🔫 Выбери группу, чтобы посмотреть",
            reply_markup=get_years_keyboard(),
        )

        return

    tomorrow_date = (
        datetime.now()
        + timedelta(days=1)
    ).strftime(
        "%d.%m.%Y"
    )

    lessons = get_lessons_by_date(
        group,
        tomorrow_date,
    )

    if not lessons:

        await message.answer(
            f"{get_tomorrow_no_lessons(message.from_user.id)} "
        )
        # await message.answer(
        #     "🙏 Друзья, расписания сейчас нет даже на Яндекс Диске.\n\n🫶 Работа наших серверов стабильна как и всегда. <a href='https://t.me/hse_perm_helper_news'>Новости</a>"
        # )

        return

    text = (
        f"👀 На завтра — {tomorrow_date}\n"
    )

    text += format_lessons(
        lessons,
        telegram_id=message.from_user.id,
    )

    await message.answer(
        text
    )

    await message.answer(
        "🍏 Скидка до 20% в ЗЯ по промокоду <a href='https://go.2038.pro/af2f4b64c3bfa2a1?erid=LdtCKFJmG&m=61'>СТАРТ</a>",
        link_preview_options={"is_disabled": True}
    )

@router.message(
    lambda m: m.text == "📆 Завтра"
)
async def tomorrow_button(
    message: Message,
):
    await tomorrow_handler(
        message
    )
