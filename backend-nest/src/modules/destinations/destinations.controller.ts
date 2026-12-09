import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { DestinationsService } from './destinations.service';
import { DestinationDiscoveryFacade } from './destination-discovery.facade';
import { DestinationSuggestionService } from './destination-suggestion.service';
import { CreateDestinationDto } from './dto/create-destination.dto';
import { ApiResponseBuilder } from '../../common/builders/api-response.builder';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { StaffGuard } from '../auth/staff.guard';
import { ReplaceDestinationDto, UpdateDestinationDto } from './dto/destination-write.dto';
import { estimateTripCost, loadRates } from '../itineraries/trip-cost';
import { ListRequest, ListRequestContext } from '../../common/query/list-request.decorator';

interface MaybeAuthRequest extends Request {
  user?: AuthenticatedUser;
}

@Controller('api/destinations')
export class DestinationsController {
  constructor(
    private readonly destinations: DestinationsService,
    private readonly discovery: DestinationDiscoveryFacade,
    private readonly suggestions: DestinationSuggestionService,
    private readonly response: ApiResponseBuilder,
  ) {}

  @Get()
  async list(@ListRequest() request: ListRequestContext) {
    const destinations = await this.destinations.listWithQuery(request);
    return this.response.withMessage('Lista carregada com sucesso.').build(destinations);
  }

  @Get('search')
  async search(@Query('q') q?: string, @Query('country') country?: string, @Query('city') city?: string, @Req() request?: MaybeAuthRequest) {
    const result = await this.discovery.searchOrDiscover({ q, country, city, actorId: request?.user?.id ?? null });
    return this.response
      .withMessage(result.discovered ? 'Resultados carregados (destino enriquecido).' : 'Resultados da busca carregados com sucesso.')
      .build(result.data);
  }

  @Post('suggest')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async suggest(@CurrentUser() user: AuthenticatedUser) {
    const destination = await this.suggestions.suggest(user.id);
    return this.response.withMessage(`Destino sugerido com base no seu perfil: ${destination.name}.`).build(destination);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() dto: CreateDestinationDto) {
    const destination = await this.destinations.create(dto);
    return this.response.withMessage('Registro criado com sucesso.').build(destination);
  }

  @Get(':id')
  async retrieve(@Param('id', ParseIntPipe) id: number) {
    const destination = await this.destinations.findOne(id);
    return this.response.withMessage('Registro carregado com sucesso.').build(destination);
  }

  /** Estimativa de custo da viagem (no destino + passagens a partir do Brasil), para avisar orçamento irreal. */
  @Get(':id/trip-estimate')
  async tripEstimate(
    @Param('id', ParseIntPipe) id: number,
    @Query('days') days?: string,
    @Query('companionship') companionship?: string,
    @Query('hotel_level') hotelLevel?: string,
    @Query('currency') currency?: string,
  ) {
    const destination = await this.destinations.findOne(id);
    const duration = Math.min(Math.max(Number.parseInt(days ?? '', 10) || 0, 1), 60);
    const estimate = estimateTripCost({
      costProfile: destination.cost_profile,
      country: destination.country,
      days: duration,
      companionship,
      hotelLevel,
      currency: /^[A-Z]{3}$/.test(currency ?? '') ? (currency as string) : 'BRL',
      rates: await loadRates(),
    });
    return this.response.withMessage('Estimativa calculada com sucesso.').build(estimate);
  }

  // Escrita por id so para staff (o Django aceitava qualquer usuario autenticado).
  @Put(':id')
  @UseGuards(JwtAuthGuard, StaffGuard)
  async replace(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseIntPipe) id: number, @Body() dto: ReplaceDestinationDto) {
    const destination = await this.destinations.updateDestination(id, dto, user.id);
    return this.response.withMessage('Registro atualizado com sucesso.').build(destination);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, StaffGuard)
  async update(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDestinationDto) {
    const destination = await this.destinations.updateDestination(id, dto, user.id);
    return this.response.withMessage('Registro atualizado com sucesso.').build(destination);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, StaffGuard)
  async remove(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseIntPipe) id: number) {
    await this.destinations.removeDestination(id, user.id);
    return this.response.withMessage('Registro removido com sucesso.').build(null);
  }
}
