<?php

namespace App\Filament\Resources;

use Filament\Tables;
use Filament\Tables\Table;

use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;

use App\Models\Lot;
use App\Filament\Resources\LotResource\Pages;

class LotResource extends Resource
{
    protected static ?string $model = Lot::class;

    protected static ?string $navigationIcon = 'heroicon-o-rectangle-stack';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\TextInput::make('name')
                    ->required()
                    ->maxLength(255),
                Forms\Components\TextInput::make('likes')
                    ->required()
                    ->numeric()
                    ->default(0),
                Forms\Components\TextInput::make('views')
                    ->required()
                    ->numeric()
                    ->default(0),
				Forms\Components\Select::make('user_id')
				   ->relationship('author', 'name')
				   ->required()
				   ->searchable()
				   ->preload()
            ]);
    }

	public static function table(Table $table): Table
	{
		return $table
			->columns([
				Tables\Columns\TextColumn::make('id')
										 ->sortable(),
				Tables\Columns\TextColumn::make('name')
										 ->searchable()
										 ->sortable(),
				Tables\Columns\TextColumn::make('author.name')
										 ->label('Владелец')
										 ->sortable()
										 ->searchable(),
				Tables\Columns\TextColumn::make('likes')->sortable(),
				Tables\Columns\TextColumn::make('views')->sortable(),
				Tables\Columns\TextColumn::make('created_at')
										 ->dateTime()
										 ->sortable(),
			])
			->filters([])
			->actions([
				Tables\Actions\EditAction::make(),
				Tables\Actions\DeleteAction::make(),
			])
			->bulkActions([
				Tables\Actions\DeleteBulkAction::make(),
			]);
	}

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListLots::route('/'),
            'create' => Pages\CreateLot::route('/create'),
            'edit' => Pages\EditLot::route('/{record}/edit'),
        ];
    }
}
