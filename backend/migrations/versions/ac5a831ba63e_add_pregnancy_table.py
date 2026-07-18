"""Add pregnancy table

Revision ID: ac5a831ba63e
Revises: dd069d93d12c
Create Date: 2026-07-18 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID

# revision identifiers, used by Alembic.
revision = 'ac5a831ba63e'
down_revision = 'dd069d93d12c'
branch_labels = None
depends_on = None

def upgrade() -> None:
    # Create pregnancy_logs table
    op.create_table('pregnancy_logs',
        sa.Column('id', UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', UUID(as_uuid=True), nullable=False),
        sa.Column('due_date', sa.Date(), nullable=False),
        sa.Column('current_week', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('appointments', sa.JSON(), nullable=True),
        sa.Column('notes', sa.String(), nullable=True),
        sa.Column('trimester', sa.String(), nullable=True),
        sa.Column('symptoms', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )

def downgrade() -> None:
    op.drop_table('pregnancy_logs')